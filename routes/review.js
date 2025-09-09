const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const { reviewschema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const listing = require("../models/listing.js");
const Review = require("../models/review.js");



const validatereview = (req, res, next) => {
  let { error } = reviewschema.validate(req.body); 
  if (error) {
    let errmsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errmsg);
  }
  next();
};



router.post("/", validatereview, wrapAsync(async (req, res) => {
    let list = await listing.findById(req.params.id);
    if (!list) throw new ExpressError(404, "Listing not found");

    let newReview = new Review(req.body.review); 
    await newReview.save();

    list.reviews.push(newReview._id);
    await list.save();

    console.log("new review saved");
      req.flash("success","new Review Created");
    res.redirect(`/listings/${list._id}`);  
}));



router.delete("/:reviewId", wrapAsync(async (req, res) => {
    let { id, reviewId } = req.params;

    await listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);

    console.log("review deleted");
      req.flash("success","new Review Deleted");
    res.redirect(`/listings/${id}`);
}));


module.exports = router;
