const express = require('express');
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const ejsmate = require("ejs-mate");
const mongoose = require('mongoose');

const listing = require("./models/listing.js");
const ExpressError = require("./utils/ExpressError.js");
const wrapAsync = require("./utils/wrapAsync.js");
const { listingschema, reviewschema } = require("./schema.js");
const Review = require("./models/review.js");
const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const session=require("express-session");
const flash=require("connect-flash");
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}
main()
  .then(() => {
    console.log("Connection Successful to MongoDB");
  })
  .catch(err => console.log("MongoDB Connection Error:", err));


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsmate);

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));


 const sessionoptions={
secret:"mysecretstring",
resave:false,
saveUninitialized:true,
cookies:{
  expires:Date.now()+7*24*60*60*1000,
  maxAge:7*24*60*60*1000,
  httpOnly:true,
}
 };
 app.use(session(sessionoptions));
 app.use(flash());

app.use((req,res,next)=>{
res.locals.success=req.flash("success");
res.locals.error=req.flash("error");
console.log(res.locals.success);
next();
  });
// Test route
app.get("/testlisting", async (req, res) => {
  let samplelisting = new listing({
    title: "My new village",
    description: "mohanpur",
    price: 1200,
    location: "Patna",
    country: "India",
  });
  await samplelisting.save();
  console.log("✅ Sample listing created");
  res.send("success");
});

app.get("/", (req, res) => {
  res.send("Welcome here!");
});

// Routes
app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);

// 404 handler
app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

// Error handler
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("error.ejs", { err });
});

// Server
app.listen(8080, () => {
  console.log("Server is running on port 8080");
});
