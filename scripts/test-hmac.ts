import { generateHmac, verifyHmac } from '../src/lib/crypto';

function runTests() {
  console.log("=== Running HMAC Verification Tests ===");

  const invoiceId = "test-invoice-12345";
  const amountCents = 15000; // $150.00
  
  // 1. Generate signature
  const signature = generateHmac(invoiceId, amountCents);
  console.log(`Generated Signature for ${invoiceId} and ${amountCents} cents: ${signature}`);
  
  // 2. Verify with correct details
  const isValid = verifyHmac(invoiceId, amountCents, signature);
  console.log(`Verification with correct details: ${isValid ? "PASSED ✅" : "FAILED ❌"}`);
  if (!isValid) throw new Error("Expected signature to be valid!");

  // 3. Verify with modified amount (simulating tamper)
  const tamperedAmount = 1500; // $15.00 instead of $150.00
  const isTamperedAmountValid = verifyHmac(invoiceId, tamperedAmount, signature);
  console.log(`Verification with tampered amount (1500 instead of 15000): ${!isTamperedAmountValid ? "PASSED (Rejected) ✅" : "FAILED (Accepted) ❌"}`);
  if (isTamperedAmountValid) throw new Error("Expected tampered amount to be rejected!");

  // 4. Verify with modified invoice ID (simulating tamper)
  const tamperedInvoiceId = "test-invoice-12345-modified";
  const isTamperedIdValid = verifyHmac(tamperedInvoiceId, amountCents, signature);
  console.log(`Verification with tampered invoice ID: ${!isTamperedIdValid ? "PASSED (Rejected) ✅" : "FAILED (Accepted) ❌"}`);
  if (isTamperedIdValid) throw new Error("Expected tampered invoice ID to be rejected!");

  console.log("=== All HMAC Tests Passed Successfully! ===");
}

try {
  runTests();
} catch (error) {
  console.error("Test execution failed:", error);
  process.exit(1);
}
