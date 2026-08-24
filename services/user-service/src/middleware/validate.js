const Joi = require('joi');

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  role: Joi.string().valid('admin', 'customer').default('customer')
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  email: Joi.string().email(),
  role: Joi.string().valid('admin', 'customer')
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
  validateCreate: validate(createUserSchema),
  validateUpdate: validate(updateUserSchema)
};
