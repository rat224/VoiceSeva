from datetime import date, timedelta
from typing import Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="VoiceSeva API", version="1.0.0",
              description="Key-free demo API for voice-first electricity bill assistance.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEMO_BILL = {
    "consumer_number": "1234567890",
    "consumer_name": "Anita Rao (sample)",
    "provider": "Demo Electricity Board",
    "billing_period": "01 Nov 2026 – 30 Nov 2026",
    "units": 142,
    "previous_balance": 120,
    "current_charges": 730,
    "total_amount": 850,
    "due_date": (date.today() + timedelta(days=10)).isoformat(),
    "status": "Unpaid (demo data)"
}

class BillRequest(BaseModel):
    consumer_number: str = Field(default="1234567890", min_length=4, max_length=20)

class AskRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    language: str = "en"

class PaymentRequest(BaseModel):
    consumer_number: str = "1234567890"
    amount: int = Field(gt=0)
    confirmed: bool = False

@app.get("/")
def root():
    return {"service": "VoiceSeva API", "status": "ok", "demo_only": True}

@app.get("/api/health")
def health():
    return {"status": "healthy", "mode": "offline-demo", "api_keys_required": False}

@app.post("/api/bill")
def get_bill(payload: BillRequest):
    # This intentionally returns sample data only. No real utility lookup occurs.
    return {**DEMO_BILL, "consumer_number": payload.consumer_number, "demo": True}

@app.post("/api/ask")
def ask(payload: AskRequest):
    text = payload.message.lower()
    if any(word in text for word in ["due", "last date", "date", "ಕಡೆ ದಿನ", "ಕೊನೆಯ ದಿನ", "तारीख", "आखिरी"]):
        answer = f"Your sample bill due date is {DEMO_BILL['due_date']}."
        intent = "due_date"
    elif any(word in text for word in ["unit", "ಬಳಕೆ", "ಯುನಿಟ್", "यूनिट", "consumption"]):
        answer = f"You used {DEMO_BILL['units']} units in this sample billing period."
        intent = "units"
    elif any(word in text for word in ["pay", "payment", "ಪಾವತಿ", "ಕಟ್ಟು", "भुगतान", "भरना"]):
        answer = f"The sample bill total is ₹{DEMO_BILL['total_amount']}. I can guide you through a simulated payment. No money will be transferred."
        intent = "payment_guidance"
    elif any(word in text for word in ["amount", "bill", "ಎಷ್ಟು", "ಬಿಲ್", "कितना", "बिल"]):
        answer = f"Your sample electricity bill is ₹{DEMO_BILL['total_amount']}. It includes ₹{DEMO_BILL['current_charges']} current charges and ₹{DEMO_BILL['previous_balance']} previous balance."
        intent = "bill_amount"
    else:
        answer = "I can explain your bill amount, due date, units used, or payment steps. Please ask me one of those questions."
        intent = "help"
    return {"intent": intent, "answer": answer, "language": payload.language, "demo": True}

@app.post("/api/payment/simulate")
def simulate_payment(payload: PaymentRequest):
    if not payload.confirmed:
        return {"status": "confirmation_required", "message": "Please confirm before simulating payment."}
    if payload.amount != DEMO_BILL["total_amount"]:
        return {"status": "amount_mismatch", "message": "The amount does not match the sample bill. No payment was made."}
    return {
        "status": "success",
        "transaction_id": "VS-DEMO-2026-001",
        "amount": payload.amount,
        "message": "Demo payment completed. No real money was transferred."
    }
