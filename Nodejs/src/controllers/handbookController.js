const handbookService = require('../services/handbookService');

let createHandbook = async (req, res) => {
    try {
        let response = await handbookService.createHandbook(req.body);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' });
    }
}

let getAllHandbook = async (req, res) => {
    try {
        let response = await handbookService.getAllHandbook();
        return res.status(200).json(response);
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' });
    }
}

let getDetailHandbookById = async (req, res) => {
    try {
        let response = await handbookService.getDetailHandbookById(req.query.id);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(200).json({ errCode: -1, errMessage: 'Error from server' });
    }
}

module.exports = { createHandbook, getAllHandbook, getDetailHandbookById };