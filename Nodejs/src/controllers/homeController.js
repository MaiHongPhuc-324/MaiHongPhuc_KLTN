const db = require('../models/index')
const CRUDService = require('../services/CRUDService')
const getHomepage = (req, res) => {
    //process date

    //call model
    res.send('Hello World! with MHP')
}
const getABC = (req, res) => {
    res.send('Check ABC')
}
const getHoidanIT = async (req, res) => {
    try {
        let data = await db.User.findAll()
        res.render('sample.ejs')
        data: JSON.stringify(data)
    } catch (e) {
        console.log(e)
    }
}
const getCRUD = (req, res) => {
    res.render('crud.ejs')
}
const postCRUD = async (req, res) => {
    const message = await CRUDService.createNewUser(req.body)
    console.log(message)
    return res.send('post crud from sever')
}
const displayGetCRUD = async (req, res) => {
    const data = await CRUDService.getAllUser()
    return res.render('displayCRUD.ejs', {
        dataTable: data
    })
}
const getEditCRUD = async (req, res) => {
    const userId = req.query.id
    if (userId) {
        const userData = await CRUDService.getUserInfoById(userId)

        return res.render('editCRUD.ejs', {
            user: userData
        })
    }
    else {
        return res.send('Users not found!')
    }
}
const putCRUD = async (req, res) => {
    const data = req.body
    const allUsers = await CRUDService.updateUserData(data)
    return res.render('displayCRUD.ejs', {
        dataTable: allUsers
    })
}
let deleteCRUD = async (req, res) => {
    const id = req.query.id
    if (id) {
        await CRUDService.deleteUserById(id)
        return res.send('delete user succed!')
    } else {
        return res.send('user not found!')
    }

}
module.exports = {
    getHomepage, getABC, getHoidanIT, getCRUD, postCRUD, displayGetCRUD, getEditCRUD, putCRUD, deleteCRUD
}