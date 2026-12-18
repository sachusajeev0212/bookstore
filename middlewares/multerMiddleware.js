const multer = require("multer");

const storage = multer.diskStorage({
  //destination

  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },

  //filename

  filename: (req, file, cb) => {
    let date = Date.now();
    cb(null, `bookstore-${date}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype == "image/png" ||
    file.mimetype == "image/jpg" ||
    file.mimetype == "image/jpeg" ||
    file.mimetype == "image/avif"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const multerConfig = multer({ fileFilter, storage });

module.exports = multerConfig;