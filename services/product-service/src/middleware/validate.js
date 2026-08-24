const Joi = require('joi');

const createProductSchema = Joi.object({
  name: Joi.string().min(2).max(150).required(),
  description: Joi.string().max(1000).allow(''),
  price: Joi.number().positive().precision(2).required(),
  stock: Joi.number().integer().min(0).required(),
  category: Joi.string().max(50)
});

const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(150),
  description: Joi.string().max(1000).allow(''),
  price: Joi.number().positive().precision(2),
  stock: Joi.number().integer().min(0),
  category: Joi.string().max(50)
}).min(1);

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        error: 'ValidationError',
        details: error.details.map((d) => d.message)
      });
    }
    req.body = value;
    next();
  };
}

module.exports = {
  validateCreate: validate(createProductSchema),
  validateUpdate: validate(updateProductSchema)
};
