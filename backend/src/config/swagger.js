const swaggerJsdoc = require("swagger-jsdoc");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "SlotMarket API",
      version: "1.0.0",
      description: "API documentation for SlotMarket",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [
    path.resolve(__dirname, "../routes/auth.routes.js"),
    path.resolve(__dirname, "../routes/vessel.routes.js"),
    path.resolve(__dirname, "../routes/voyage.routes.js"),
    path.resolve(__dirname, "../routes/offer.routes.js"),
    path.resolve(__dirname, "../routes/booking.routes.js"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

console.log("Swagger paths:", Object.keys(swaggerSpec.paths || {}));

module.exports = swaggerSpec;
