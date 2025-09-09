const express=require("express");
const router=express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingschema, reviewschema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const listing = require("../models/listing.js");



const validatelisting = (req, res, next) => {
  let { error } = listingschema.validate(req.body);
  if (error) {
    let errmsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errmsg);
  } else {
    next();
  }
};




// Index Route
// ---------------------
router.get("/", wrapAsync(async (req, res) => {
  const allListings = await listing.find({});
  res.render("listings/index.ejs", { allListings });
}));

// ---------------------
// New Route
// ---------------------
router.get("/new", (req, res) => {
  res.render("listings/new.ejs");
});

// ---------------------
// Create Route
// ---------------------
router.post("/", validatelisting, wrapAsync(async (req, res) => {
  const newlisting = new listing(req.body.listing);
  req.flash("success","new Listing Created");
  await newlisting.save();
  res.redirect("/listings");
}));

// ---------------------
// Edit Route
// ---------------------
router.get("/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listingData = await listing.findById(id);
  if (!listingData) {
    throw new ExpressError(404, "Listing not found");
  }
  res.render("listings/edit.ejs", { listing: listingData });
}));

// ---------------------
// Update Route
// ---------------------
router.put("/:id", validatelisting, wrapAsync(async (req, res) => {
  let { id } = req.params;
  const updatedListing = await listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });
  if (!updatedListing) {
    throw new ExpressError(404, "Listing not found");
  }
    req.flash("success","new Listing Updated");
  res.redirect(`/listings/${id}`);
}));

// ---------------------
// Delete Route
// ---------------------
router.delete("/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedlisting = await listing.findByIdAndDelete(id);
  console.log("Deleted listing:", deletedlisting);
    req.flash("success","new Listing Deleted");
  res.redirect("/listings");
}));

// ---------------------
// Show Route
// ---------------------
router.get("/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listings = await listing.findById(id).populate("reviews");
  if (!listings) {
     req.flash("error"," Listing Doesn't Exist");
     res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listings });
}));
module.exports=router;
