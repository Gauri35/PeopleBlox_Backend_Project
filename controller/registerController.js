import prisma from '../DB/db.config.js'
import bcrypt from 'bcrypt'

export const registerUser = async(req, res) => {
 
    const { username, password } = req.body

    //username should not be empty
    if(username == null || username.length === 0){
        return res.json({status:403, message:"Username cannot be empty"})
    }

    //check if user exists
    const usernameExists = await prisma.user.findFirst({
        where: {
            username: username
        }
    })

    if(usernameExists) {
        return res.json({status:403, message:"Username already exists! Try other username"})
    }

    //validate password format 
    //8 or more characters, one capital letter, one lowercase letter, one digit, one symbol, no whitespaces
    var passw = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@.#$!%*?&])[A-Za-z\d@.#$!%*?&]{8,15}$/;
    if(!password.match(passw)){
        return res.json({status: 401, message:"Incorrect password format"})
    }

    //hash the password
    const hashedPassword = await bcrypt.hash(password, 10)
    let user = null;

    //store in db 
    try{
        user = await prisma.user.create({
            data: {
                username: username,
                password: String(hashedPassword)
            }
        })
    }
    catch(error){
        return res.json({status:500, message: "Error while inserting in database"})
    }

    //return result
    return res.json({status:201, data:user, message:"User registered successfully"})
}