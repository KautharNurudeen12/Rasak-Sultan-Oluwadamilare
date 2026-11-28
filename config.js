// Store settings. Edit this file to change contact details, delivery fees and payments.
const CONFIG = {
  storeName: "RSD Jersey Plug",
  phoneDisplay: "0812 767 2779",
  whatsappNumber: "2348127672779", // country code, no "+" and no leading 0
  // Sample fees in naira. Change them to your real prices.
  deliveryAreas: [
    { name: "Ojo", fee: 1500 },
    { name: "LASU", fee: 1500 },
    { name: "Agege", fee: 2500 },
    { name: "Berger", fee: 3000 },
    { name: "Ikorodu", fee: 3500 },
  ],
  // Sample extra charge in naira for printing a name and/or number on one jersey.
  printFee: 3000,
  // Paste your Paystack PUBLIC key (starts with pk_) to switch on online payment.
  // Never put a secret key (sk_) anywhere in this project.
  paystackPublicKey: "",
};
