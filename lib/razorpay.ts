import "server-only";
import Razorpay from "razorpay";

export function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const mode = process.env.RAZORPAY_MODE;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are missing.");
  }

  if (mode !== "test") {
    throw new Error("Only Razorpay test mode is permitted.");
  }

  if (!keyId.startsWith("rzp_test_")) {
    throw new Error("Invalid Razorpay test credentials.");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}