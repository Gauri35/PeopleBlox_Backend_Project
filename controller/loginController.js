import prisma from '../DB/db.config.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export const loginUser = async(req, res) => {

    const { username, password } = req.body

    //validate username and password fields
    if(username == null || password == null || username.length === 0 || password.length === 0){
        return res.json({status:400, message:"Missing credentials"})
    }

    let user = null;

    //check if locked
    const locked = await checkIfLocked(username)
    if(locked || locked != null) {
        return res.json({status: 403, message: `Account locked. Try again after ${locked.unlockTime}`})
    }

    //query db for user
    try{
        user = await prisma.user.findFirst({
            where: {
                username: username
            }
        })

        //if user doesn't exist
        if(!user || user == null){
            return res.json({status:404, message:"User not found! PLease register"})
        }

        //compare passwords
        const db_password = user.password
        const matches = await bcrypt.compare(password, db_password)

        if(!matches){
            const count = await failedLogin(username) 
            return res.json({status:401, message:`Incorrect password! ${count} attempts remaining`})
        }
    }
    catch(error){
        return res.json({status:500, message: "Error during login"})
    }

    //return a jwt
    const token = jwt.sign(user.username, process.env.JWT_SECRET_KEY)
    return res.json({status:200, token:token, message:"Successfully logged in"})
}

const checkIfLocked = async (username) => {

    //firstly check if user table can_login_again_at table has a null value or not 
    //if not null return can_login_again_at - curr (a json object)
    //if null go ahead and perform other checks
    let canLoginAgainAt = null
    try{
        canLoginAgainAt = await prisma.user.findFirst({
            select: {
                can_login_again_at: true
            },
            where: {
                username: username
            }
        })
    }
    catch(error){
        return {message:"Error while checking lock status"}
    }

    if(canLoginAgainAt.can_login_again_at == null) {
        return null;
    }

    //const try_again_in = Date(canLoginAgainAt.can_login_again_at) -  Date.now()
    const date = new Date(canLoginAgainAt.can_login_again_at)
    const try_again_in = date.getTime() - Date.now()

    console.log(try_again_in)
    
    if(try_again_in <= 0){
        ///update user table
        await prisma.user.update({
            where: {
                username: username
            }, 
            data: {
                can_login_again_at: null
            }
        })
    }

    let h,m,s;
    h = Math.floor(try_again_in/1000/60/60);
    m = Math.floor((try_again_in/1000/60/60 - h)*60);
    s = Math.floor(((try_again_in/1000/60/60 - h)*60 - m)*60);

    s < 10 ? s = `0${s}`: s = `${s}`
    m < 10 ? m = `0${m}`: m = `${m}`
    h < 10 ? h = `0${h}`: h = `${h}`

    const obj = {
        unlockTime: `${h}:${m}:${s}`
    }

    return obj
}

const failedLogin = async (username) => {

    console.log("inside failed login")

    //create an entry in login_history table
    try{
        const entry = await prisma.login_history.create({
            data: {
                user_name: username,
                timestamp: Date.now()
            }
        })
    }
    catch(error){
        console.log(error)
    }
    
    //delete the entries associated to a username from login_history table with timstamps earlier that current_time - 12hrs
    const time = Date.now() - (30 * 1000)

    try{
        await prisma.login_history.deleteMany({
            where: {
                user_name: username,
                timestamp: {
                    lte: BigInt(time)
                }
            }
        })
    }
    catch(error){
        console.log(error)
    }

    //get all counts associated with a user with timestamp greater than curr-12hrs
    const count = await prisma.login_history.count({
        where: {
            user_name: username
        }
    })

    const date = new Date(Date.now() + (60*1000))
    //console.log(date)

    //if count < 5 return null -> not locked
    if(count < 5) {
        return (5-count)
    }

    //if count >= 5 update user table with can_login_again_at = curr + 24hrs
    await prisma.user.update({
        where: {
            username: username
        },
        data: {
            can_login_again_at: date
        }
    })

    //return how many attempts remaining (5 - count or 0)
    if(count >= 5) return 0

    return (5 - count)
}
