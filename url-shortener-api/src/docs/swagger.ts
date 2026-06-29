
import swaggerJSDoc from "swagger-jsdoc";



const options ={
    definition:{
        openapi: "3.0.0",
        info:{
            title:"URL Shortner Api",
            version:"1.0.0",
            description:"A prodution-ready URL Shortner Api built with Express, Typescript, MongoDB and Redis",
        },

        servers:[
            {
                url:"http://localhost:5000"
            },
        ],
    },
    apis:[
        "./src/routes/*.ts"
    ],

};

export const swaggerSpec = swaggerJSDoc(options);

