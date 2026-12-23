"use client";

import { useActionState } from "react";
import { submitEnquiry } from "./actions";

const initialState = {
  success: false,
  message: "",
};

export default function ContactForm() {

  const [state, formAction, pending] =
    useActionState(submitEnquiry, initialState);

  return (

   <form
  action={formAction}
  className="fv-enquiry-form"
  onSubmit={() => {
    console.log("Contact form submitted");
  }}
>
      <h3>Send Us an Enquiry</h3>

      <p className="fv-enquiry-intro">
        Complete the form below to contact our team.
      </p>

      <div className="fv-enquiry-grid">

        <label>
          Full Name *

          <input
            name="full_name"
            placeholder="Enter your full name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
          />

        </label>

        <label>
          Email Address *

          <input
            name="email"
            type="email"
            placeholder="Enter your email"
            autoComplete="email"
            maxLength={254}
            required
          />

        </label>

        <label>
          Mobile Number

          <input
            name="mobile"
            type="tel"
            placeholder="+91XXXXXXXXXX"
            autoComplete="tel"
            maxLength={16}
          />

        </label>

        <label>
          Enquiry Type *

          <select
            name="enquiry_type"
            defaultValue=""
            required
          >

            <option value="" disabled>
              Select enquiry type
            </option>

            <option>IPO Research</option>
            <option>Membership Support</option>
            <option>Payment Support</option>
            <option>Business Enquiry</option>
            <option>Other</option>

          </select>

        </label>

      </div>

      <label>
        Message *

        <textarea
          name="message"
          placeholder="How can we help you?"
          rows={5}
          minLength={10}
          maxLength={3000}
          required
        />

      </label>

      <div hidden aria-hidden="true">

        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />

      </div>

      <label className="fv-enquiry-consent">

        <input
          type="checkbox"
          name="consent"
          value="yes"
          required
        />

        <span>
          I agree that Fintrex Venture may use my
          submitted details to respond to my enquiry.
        </span>

      </label>

      <button
        type="submit"
        disabled={pending}
        className="fv-enquiry-submit"
      >

        {pending
          ? "Submitting..."
          : "Submit Enquiry →"}

      </button>

      {state.message && (

        <div
          role="status"
          className={
            state.success
              ? "fv-enquiry-success"
              : "fv-enquiry-error"
          }
        >

          {state.message}

        </div>

      )}

      <p className="fv-enquiry-privacy">
        Please do not submit passwords, OTPs,
        bank details or other sensitive information.
      </p>

    </form>

  );

}