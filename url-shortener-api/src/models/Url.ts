import { model, Schema } from "mongoose";



const urlSchema = new Schema({
    originalUrl:{
        type: String,
        required:true,

    },
    shortCode:{
        type:String,
        required: true,
        unique:true
    },
    clickCount:{
        type:Number,
        default:0,
    },
    lastAccessed:{
        type:Date,
        default:null,
    },
    expiresAt: {
        type: Date,
        default: null
    }
},{
    timestamps:true,
})


export const Url = model("Url",urlSchema);