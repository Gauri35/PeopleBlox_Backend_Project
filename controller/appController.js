import jwt from 'jsonwebtoken'

export const getHome = async (req, res) => {

    const authHeader = await req.headers.authorization
    let token

    if (authHeader.startsWith("Bearer ")){
        token = authHeader.substring(7, authHeader.length);
    } else {
        return res.json({status:401, message: "Unauthorized user"})
    }

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) => {
        if(err){
            return res.json({status:401, message: "Unauthorized user"})
        }
        else {
            return res.json({status:200, message: `Welcome, ${decoded}`})
        }
    })
}