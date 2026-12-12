import { io } from "socket.io-client";

const SERVER_URL = "http://localhost:5000";

const SENDER_COOKIE =
  "better-auth.session_token=7s5NgsB6UaepBhrCuS0TLbNuT28u89OI.1mWek9rS72Qb2DSqE%2FjpiH6ZNNRLbnSag4QS7l8R2S4%3D";
const RECEIVER_COOKIE =
  "better-auth.session_token=nMzoLuuLTdxXZR0AwFmTz7cN6aDwNVlP.Qd2SpwdfTehAkFlPvwFozkLd3x2llgUoaJoKPU4gQ%2Bg%3D";
const RECEIVER_USER_ID = "ojI42rq7mneKH2ALMYZNloKSClOcDr1L";

const connectClient = (label, cookie) => {
  return new Promise((resolve, reject) => {
    const client = io(SERVER_URL, {
      transports: ["websocket"],
      withCredentials: true,
      extraHeaders: {
        Cookie: cookie,
      },
    });

    client.on("connect", () => {
      console.log(`✅ [${label}] connected with socket ID: ${client.id}`);
      resolve(client);
    });

    client.on("connect_error", (err) => {
      console.error(`❌ [${label}] connect_error:`, err.message);
      reject(err);
    });

    client.on("socket:error", (err) => {
      console.error(`⚠️ [${label}] socket:error:`, err);
    });
  });
};

const runTest = async () => {
  let senderSocket;
  let receiverSocket;

  try {
    // ২. Sender ও Receiver দুজনের সকেটই কানেক্ট করা
    [senderSocket, receiverSocket] = await Promise.all([
      connectClient("Sender", SENDER_COOKIE),
      connectClient("Receiver", RECEIVER_COOKIE),
    ]);

    // ৩. Receiver-এর দিকে "message:new" ইভেন্ট লিসেন করা
    const receiverGotMessage = new Promise((resolve) => {
      receiverSocket.on("message:new", (msg) => {
        console.log("📩 [Receiver] received 'message:new':", msg);
        resolve(msg);
      });
    });

    // ৪. Sender-এর দিকেও "message:new" ইভেন্ট লিসেন করা (মাল্টি-ডিভাইস/ট্যাব সিঙ্ক যাচাই)
    const senderGotOwnMessage = new Promise((resolve) => {
      senderSocket.on("message:new", (msg) => {
        console.log("🔁 [Sender] received 'message:new':", msg);
        resolve(msg);
      });
    });

    // ৫. Sender থেকে "message:send" ইভেন্ট emit করা + ack চেক করা
    console.log("📤 [Sender] emitting 'message:send'...");
    senderSocket.emit(
      "message:send",
      {
        receiverId: RECEIVER_USER_ID,
        content: "হ্যালো! লাইভ সকেট মেসেজ কাজ করছে কি না চেক করছি।",
      },
      (ack) => {
        console.log("📬 [Sender] 'message:send' ack response:", ack);
      },
    );

    // ৬. দুজনের দিকেই মেসেজ পৌঁছানো পর্যন্ত অপেক্ষা করা
    await Promise.all([receiverGotMessage, senderGotOwnMessage]);
    console.log(
      "🎉 Test passed! Message saved in DB and delivered in real time.",
    );
  } catch (error) {
    console.error("💥 Test failed:", error);
  } finally {
    // ৭. কাজ শেষে কানেকশন বন্ধ করা
    senderSocket?.disconnect();
    receiverSocket?.disconnect();
  }
};

runTest();
