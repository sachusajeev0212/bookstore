const bookModel = require("../models/bookModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
exports.addBook = async (req, res) => {
  try {
    

    const {
      title,
      author,
      noOfPages,
      price,
      discountedPrice,
      abstract,
      publisher,
      language,
      ISBN,
      category,
    } = req.body;

    const uploadedImages = (req.files || []).map((file) => file.filename);
    if (uploadedImages.length === 0) {
      return res.status(400).json({ message: "At least one book image is required" });
    }

    const newBook = new bookModel({
      title,
      author,
      noOfPages,
      imgURl: uploadedImages[0],
      price,
      discountedPrice,
      abstract,
      publisher,
      language,
      ISBN,
      category,
      uploadedImages,
      sellerMail: req.userMail,
    });

    await newBook.save();
    res.status(201).json({ message: "book successfully saved", newBook });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "something went wrong in the server" });
  }
};

exports.getAllBooks = async (req, res) => {
  try {
    const { search = "" } = req.query;
    const query = {
      sellerMail: { $ne: req.userMail },
      title: {
        $regex: search,
        $options: "i",
      },
    };

    const allBooks = await bookModel.find(query);
    res.status(200).json(allBooks);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "something went wrong in the server" });
  }
};

exports.getAllBooksAdmin = async (req, res) => {
  try {
    const allBooks = await bookModel.find();
    res.status(200).json(allBooks);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "something went wrong in the server" });
  }
};

exports.getSingleBook = async (req, res) => {
  try {
    const { bookId } = req.params;
    const bookData = await bookModel.findById(bookId);
    res.status(200).json(bookData);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "something went wrong in the server" });
  }
};

exports.getLimitedBooks = async (req, res) => {
  try {
    const books = await bookModel.find().limit(3);
    res.status(200).json(books);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "something went wrong in the server" });
  }
};
exports.buyBook = async(req,res)=>{
  try {
    const { id } = req.params;
    const buyerMail = req.userMail;

    const bookData = await bookModel.findById(id);
    if (!bookData) {
      return res.status(404).json({ message: "Book not found" });
    }

    const amount = bookData.discountedPrice > 0
      ? bookData.discountedPrice
      : bookData.price;
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Invalid book price" });
    }

    const session = await stripe.checkout.sessions.create({
      allowed_payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: bookData.title,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "http://localhost:5173/payment-cancel",
      metadata: {
        bookId: id,
        buyerMail,
      },
    });

    return res.status(200).json({
      sessionId: session.id,
      checkoutURL: session.url,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Something went wrong in the server" });
  }
};

exports.confirmBookPurchase = async (req, res) => {
  try {
    const { session_id: sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ message: "Checkout session is required" });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") {
      return res.status(409).json({ message: "Payment has not been completed" });
    }

    const { bookId, buyerMail } = session.metadata || {};
    if (!bookId || buyerMail !== req.userMail) {
      return res.status(403).json({ message: "Payment does not match this user" });
    }

    const book = await bookModel.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.buyerMail = buyerMail;
    await book.save();
    return res.status(200).json({ message: "Purchase confirmed" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Could not confirm payment" });
  }
};