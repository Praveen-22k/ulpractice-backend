// const express = require("express");
// const router = express.Router();
// const Chat = require("../models/chat");
// const firestore = require("../config/firebase");
// const { authMiddleware } = require("../middleware/Auth");
// const { Op } = require("sequelize");
// const Conversation = require("../models/conversation");
// // ─── CHAT ROUTES (no auth needed — sidebar/meta) ──────────────────────────────

// // GET all chats for sidebar 1
// router.get("/chats", authMiddleware, async (req, res) => {
//   // add authMiddleware
//   try {
//     console.log("USER FROM TOKEN:", req.user);
//     const chats = await Chat.findAll({
//       where: {
//         users: { [Op.contains]: [req.user.id] }, // ✅ only return chats user belongs to
//       },
//       order: [
//         ["pinned", "DESC"],
//         ["updatedAt", "DESC"],
//       ],
//     });
//     res.json(chats);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// //GET single chat by ID 2
// // router.get("/messages/:chatId", authMiddleware, async (req, res) => {
// //   try {
// //     const chat = await Chat.findByPk(req.params.chatId);
// //     if (!chat) {
// //       return res.status(404).json({ error: "Chat not found" });
// //     }

// //     // ✅ Block users who don't belong to this chat
// //     if (!chat.users.includes(req.user.id)) {
// //       return res.status(403).json({ error: "Access denied" });
// //     }

// //     res.json(chat);
// //   } catch (err) {
// //     res.status(500).json({ error: err.message });
// //   }
// // });

// // POST create new chat 3
// router.post("/chats", authMiddleware, async (req, res) => {
//   try {
//     const { otherUserId } = req.body;

//     // ✅ create chat with logged-in user + selected user
//     const chat = await Chat.create({
//       users: [req.user.id, otherUserId],
//     });

//     res.status(201).json(chat);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // PUT update chat (preview, badge, time etc.) 4
// router.put("/chats/:id", async (req, res) => {
//   try {
//     const chat = await Chat.findByPk(req.params.id);
//     if (!chat) return res.status(404).json({ error: "Chat not found" });
//     await chat.update(req.body);
//     res.json(chat);
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // DELETE chat 5
// router.delete("/chats/:id", async (req, res) => {
//   try {
//     await Chat.destroy({ where: { id: req.params.id } });
//     res.json({ message: "Chat deleted" });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // ─── MESSAGE ROUTES (🔒 auth required) ────────────────────────────────────────

// // GET all messages for a chat room 6
// router.get("/messages/:chatId", authMiddleware, async (req, res) => {
//   try {
//     const snapshot = await firestore
//       .collection("messages")
//       .doc(req.params.chatId)
//       .collection("chats")
//       .orderBy("timestamp", "asc")
//       .get();

//     const messages = snapshot.docs.map((doc) => ({
//       id: doc.id,
//       ...doc.data(),
//     }));

//     res.json(messages);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST send a new message 7
// // Sender identity always comes from JWT — never from the request body
// router.post("/messages/:chatId", authMiddleware, async (req, res) => {
//   try {
//     const { text, avatar } = req.body;

//     // Verify the target chat exists
//     const chat = await Chat.findByPk(req.params.chatId);
//     if (!chat) return res.status(404).json({ error: "Chat not found" });

//     const newMessage = {
//       sender: req.user.name, // ✅ always from JWT, can't be faked
//       senderId: req.user.id, // ✅ track who sent it
//       text,
//       avatar: avatar || null,
//       timestamp: new Date().toISOString(),
//       seen: false,
//     };

//     const docRef = await firestore
//       .collection("messages")
//       .doc(req.params.chatId)
//       .collection("chats")
//       .add(newMessage);

//     // Update preview in PostgreSQL
//     await Chat.update(
//       { preview: text, time: new Date().toISOString() },
//       { where: { id: req.params.chatId } },
//     );

//     res.status(201).json({ id: docRef.id, ...newMessage });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// });

// // DELETE a message 8 (🔒 auth required)
// router.delete(
//   "/messages/:chatId/:messageId",
//   authMiddleware,
//   async (req, res) => {
//     try {
//       await firestore
//         .collection("messages")
//         .doc(req.params.chatId)
//         .collection("chats")
//         .doc(req.params.messageId)
//         .delete();

//       res.json({ message: "Message deleted" });
//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   },
// );

// module.exports = router;

const express = require("express");
const router = express.Router();
const firestore = require("../config/firebase");
const { authMiddleware } = require("../middleware/Auth");
const { Op } = require("sequelize");
const Conversation = require("../models/conversation");
const Chat = require("../models/chat");

// GET all chats for sidebar
router.get("/chats", authMiddleware, async (req, res) => {
  try {
    const conversations = await Conversation.findAll({
      where: {
        users: { [Op.contains]: [req.user.id] },
      },
      order: [["pinned", "DESC"]],
    });

    // ✅ Dynamically get the other user's name
    const chatsWithNames = await Promise.all(
      conversations.map(async (conv) => {
        const otherUserId = conv.users.find((id) => id !== req.user.id);
        const otherUser = await Chat.findByPk(otherUserId);
        return {
          ...conv.toJSON(),
          name: otherUser ? otherUser.name : "Unknown",
          avatar: otherUser ? otherUser.avatar : null,
          initials: otherUser ? otherUser.initials : "?",
        };
      }),
    );

    res.json(chatsWithNames);
  } catch (err) {
    console.log("CHATS ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET messages for a chat
router.get("/messages/:chatId", authMiddleware, async (req, res) => {
  try {
    const chat = await Conversation.findByPk(req.params.chatId);
    if (!chat) return res.status(404).json({ error: "Chat not found" });

    if (!chat.users.includes(req.user.id)) {
      return res.status(403).json({ error: "Access denied" });
    }

    const snapshot = await firestore
      .collection("messages")
      .doc(req.params.chatId)
      .collection("chats")
      .orderBy("timestamp", "asc")
      .get();

    const messages = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(messages);
  } catch (err) {
    console.log("MESSAGES ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST send message
router.post("/messages/:chatId", authMiddleware, async (req, res) => {
  try {
    const { text, avatar } = req.body;

    const chat = await Conversation.findByPk(req.params.chatId);
    if (!chat) return res.status(404).json({ error: "Chat not found" });

    const newMessage = {
      sender: req.user.name,
      senderId: req.user.id,
      text,
      avatar: avatar || null,
      timestamp: new Date().toISOString(),
      seen: false,
    };

    const docRef = await firestore
      .collection("messages")
      .doc(req.params.chatId)
      .collection("chats")
      .add(newMessage);

    await Conversation.update(
      { preview: text, time: new Date().toISOString() },
      { where: { id: req.params.chatId } },
    );

    res.status(201).json({ id: docRef.id, ...newMessage });
  } catch (err) {
    console.log("SEND ERROR:", err.message);
    res.status(400).json({ error: err.message });
  }
});

// DELETE a message
router.delete(
  "/messages/:chatId/:messageId",
  authMiddleware,
  async (req, res) => {
    try {
      await firestore
        .collection("messages")
        .doc(req.params.chatId)
        .collection("chats")
        .doc(req.params.messageId)
        .delete();

      res.json({ message: "Message deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// GET all users (except logged in user)
router.get("/users", authMiddleware, async (req, res) => {
  try {
    const users = await Chat.findAll({
      where: {
        id: { [Op.ne]: req.user.id }, // exclude logged in user
      },
      attributes: ["id", "name", "initials", "avatar"],
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new conversation
router.post("/chats", authMiddleware, async (req, res) => {
  try {
    const { otherUserId } = req.body;

    // ✅ Check if conversation already exists
    const existing = await Conversation.findOne({
      where: {
        users: { [Op.contains]: [req.user.id, otherUserId] },
      },
    });

    if (existing) return res.json(existing); // return existing chat

    // Create new conversation
    const conversation = await Conversation.create({
      users: [req.user.id, otherUserId],
      preview: "",
      time: new Date().toISOString(),
    });

    res.status(201).json(conversation);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
