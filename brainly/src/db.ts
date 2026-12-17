import mongoose,{model, Schema} from "mongoose"

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is required");
}

await mongoose.connect(mongoUri);

const userSchema = new Schema({
    username: {type :String, unique: true},
    password: String,
    shareLink: {
        type: String,
        default: null
    },

    shareEnable: {
        type: Boolean,
        default: false
    }
});

export const userModel =  model( "Users", userSchema);

const contentSchema = new Schema({
    title : String,
    link : String,
    tags : [{type : mongoose.Schema.Types.ObjectId, ref : "Tags"}],
    userId : {type : mongoose.Schema.Types.ObjectId, ref:"Users", required: true}
});

const tagSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        unique: true
    }
});

export const tagModel = mongoose.model("Tags", tagSchema);

export const contentModel = model("contnet", contentSchema);
