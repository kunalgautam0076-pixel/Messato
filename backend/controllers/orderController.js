

const isMealAllowed = (mealType) => {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 11 && mealType === "Breakfast") return false;
  if (hour >= 11 && hour < 17 && mealType === "Lunch") return false;
  if (hour >= 17 && mealType === "Dinner") return false;

  return true;
};

const placeOrder = async (req, res) => {
  const { mealType } = req.body;

  if (!isMealAllowed(mealType)) {
    return res.status(400).json({
      message: "This meal is out of stock for current time"
    });
  }

  res.json({ success: true, message: "Order placed" });
};

module.exports = { placeOrder };

