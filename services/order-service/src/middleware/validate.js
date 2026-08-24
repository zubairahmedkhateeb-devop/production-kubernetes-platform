const Joi = require('joi');

const createOrderSchema = Joi.object({
  userId: Joi.string().required(),
  productId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required()
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'shipped', 'delivered', 'cancelled').required()
});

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
  validateCreate: validate(createOrderSchema),
  validateStatus: validate(updateStatusSchema)
};
