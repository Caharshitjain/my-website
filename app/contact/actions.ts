"use server";

import { createServiceClient } from "../../lib/supabase/service";

type ContactState = {
  success: boolean;
  message: string;
};

export async function submitEnquiry(
  previousState: ContactState,
  formData: FormData
): Promise<ContactState> {
    console.log("Enquiry server action received");

  if (process.env.CONTACT_FORM_ENABLED !== "true") {
    return {
      success: false,
      message: "Enquiry submissions are temporarily unavailable.",
    };
  }

  const fullName = String(
    formData.get("full_name") || ""
  ).trim();

  const email = String(
    formData.get("email") || ""
  ).trim().toLowerCase();

  const mobile = String(
    formData.get("mobile") || ""
  ).trim();

  const enquiryType = String(
    formData.get("enquiry_type") || ""
  ).trim();

  const message = String(
    formData.get("message") || ""
  ).trim();

  const website = String(
    formData.get("website") || ""
  );

  const allowedTypes = [
    "IPO Research",
    "Membership Support",
    "Payment Support",
    "Business Enquiry",
    "Other",
  ];

  if (website) {
    return {
      success: false,
      message: "Invalid submission.",
    };
  }

  if (fullName.length < 2 || fullName.length > 100) {
    return {
      success: false,
      message: "Please enter a valid full name.",
    };
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {
      success: false,
      message: "Please enter a valid email address.",
    };
  }

  if (mobile && !/^\+?[0-9]{10,15}$/.test(mobile)) {
    return {
      success: false,
      message: "Please enter a valid mobile number.",
    };
  }

  if (!allowedTypes.includes(enquiryType)) {
    return {
      success: false,
      message: "Please select a valid enquiry type.",
    };
  }

  if (message.length < 10 || message.length > 3000) {
    return {
      success: false,
      message: "Message must contain 10 to 3000 characters.",
    };
  }

  if (formData.get("consent") !== "yes") {
    return {
      success: false,
      message: "Please confirm your consent.",
    };
  }

  try {

    const supabase = createServiceClient();

    const { error } = await supabase
      .from("contact_enquiries")
      .insert({
        full_name: fullName,
        email,
        mobile: mobile || null,
        enquiry_type: enquiryType,
        message,
      });

    if (error) {

      console.error(
        "Enquiry insert failed:",
        error.code
      );

      return {
        success: false,
        message: "Unable to submit enquiry. Please try again.",
      };

    }

    return {
      success: true,
      message:
        "Thank you! Your enquiry has been submitted successfully.",
    };

  } catch {

    return {
      success: false,
      message: "Service temporarily unavailable. Please try again.",
    };

  }

}