const express = require('express')
    const router = express.Router()
   const Doctor = require('../models/Doctor')
  const Patient = require('../models/Patient')
const Consultation = require('../models/Consultation')

    router.post('/doctors', async (req, res) => {
  try {
       const doctor = await Doctor.create(req.body)
      res.status(201).json(doctor)
       } catch (err) {
        res.status(400).json({ error: err.message })
  }
})
      router.post('/patients', async (req, res) => {
  try {
      const patient = await Patient.create(req.body)
         res.status(201).json(patient)
  } catch (err) {
       res.status(400).json({ error: err.message })
  }
})
      router.post('/consultations', async (req, res) => {
  try {
       const { doctorId, patientId, notes } = req.body

       const doctor = await Doctor.findOne({ _id: doctorId, isActive: true })
    const patient = await Patient.findOne({ _id: patientId, isActive: true })

    if (!doctor || !patient) {
      return res.status(400).json({ error: 'Doctor or Patient not active' })
    }
       const consultation = await Consultation.create({ doctorId, patientId, notes });
    res.status(201).json(consultation)
  } catch (err) {
       res.status(400).json({ error: err.message })
  }
})
     router.get('/doctors/:id/patients', async (req, res) => {
  try {
          const consultations = await Consultation.find({
      doctorId: req.params.id,
         isActive: true,
    })
      .populate({ path: 'patientId', select: 'name age gender' })
         .sort({ consultedAt: -1 })
      .limit(10)

       const patients = consultations.map(c => c.patientId);
    res.json(patients)
  }   catch (err) {
    res.status(400).json({ error: err.message });
  }
})
router.get('/patients/:id/doctors', async (req, res) => {
  try {
        const consultations = await Consultation.find({
      patientId: req.params.id,
          isActive: true,
    })
      .populate({ path: 'doctorId', select: 'name specialization' });

       const doctors = consultations.map(c => c.doctorId);
        res.json(doctors);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
})
router.get('/doctors/:id/consultations/count', async (req, res) => {
  try {
    const count = await Consultation.countDocuments({
        doctorId: req.params.id,
      isActive: true,
    })
    res.json({ count })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})
router.get('/patients', async (req, res) => {
  try {
        const { gender } = req.query;
    const filter = { isActive: true }
        if (gender) filter.gender = gender

    const patients = await Patient.find(filter)
       res.json(patients)
  }      catch (err) {
          res.status(400).json({ error: err.message })
  }
})
      router.get('/consultations/recent', async (req, res) => {
  try {
    const consultations = await Consultation.find({ isActive: true })
      .sort({ consultedAt: -1 })
         .limit(5)
      .populate('doctorId', 'name')
          .populate('patientId', 'name')

    res.json(consultations);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
})
module.exports = router