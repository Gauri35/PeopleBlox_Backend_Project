import express from 'express'
const app = express()
const PORT = process.env.PORT || 8383
import routes from './routes/index.js'

app.use(express.json())
app.use(express.urlencoded({ extended:false }))

app.get('/', (req, res) => {
    console.log("Hit main api")
    res.send("Hi")
})

app.use(routes)

app.listen(PORT, () => {
    console.log(`Server is listening on port: ${PORT}`)
})

