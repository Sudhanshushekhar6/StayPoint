const mongoose=require("mongoose");
const schema=mongoose.Schema;
const Review = require("./review");
const listingschema= new schema({
    title:{
       type: String,
       required:true,

    },
    description:String,
    image:{
        type:String,
        set:(v)=> v===" "?"https://unsplash.com/photos/a-person-swimming-in-the-ocean-with-a-lot-of-fish-QZGW6t70IsI":v,
    },
    price:Number,
    location:String,
    country:String,
    reviews:[
        {
            type:schema.Types.ObjectId,
            ref:"Review",
        },
    ],
});
listingschema.post("findOneAndDelete",async(listing)=>{
    if(listing){
await Review.deleteMany({_id:{$in:listing.reviews}})
    }
});
const listing=mongoose.model("listing",listingschema);
module.exports=listing;