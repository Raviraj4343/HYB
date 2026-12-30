import { Request } from "../models/request.models.js";
import { User } from "../models/user.models.js";
import { Response } from "../models/response.models.js";
import { Chat } from "../models/chat.models.js";
import { Message } from "../models/message.models.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { DEFAULT_PAGE_SIZE, DELETE_WINDOW_MINUTES, REQUEST_DELETE_TIME, EDIT_WINDOW_MINUTES } from "../constants.js";
import { createAndEmitNotification, emitChatListRefresh, emitRequestChanged } from "../utils/realtime.js";
import { validateHelpRequest } from "../utils/ValidatorAI.js";


const createRequest = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    locationHint,
    contact,
    expiryDuration,
    phone
  } = req.body;

  // AI Moderation Filter
  const moderationResult = await validateHelpRequest({ title, description, category });
  if (moderationResult.isSpamOrIrrelevant) {
    throw new ApiError(400, `AI Moderation Warning: Your request was flagged as ${moderationResult.reasoning || "spam or irrelevant"}. Please revise the title and description to be serious and community-focused.`);
  }

  let imageUrls = [];

  if (req.files && req.files.length > 0) {
    const uploadPromises = req.files.map(async (file) => {
      const uploadResult = await uploadOnCloudinary(file.path);
      if (!uploadResult?.secure_url) {
        throw new ApiError(500, `Image upload failed for ${file.originalname}`);
      }
      return uploadResult.secure_url;
    });
    imageUrls = await Promise.all(uploadPromises);
  }

  const expiresAt = new Date();
  expiresAt.setHours(
    expiresAt.getHours() + (Number(expiryDuration) || 24)
  );

  if (contact === "call" && phone) {
    const trimmedPhone = phone.trim();
    if (trimmedPhone) {
      await User.findByIdAndUpdate(req.user._id, { phone: trimmedPhone });
    }
  }

  const request = await Request.create({
    title,
    description,
    category,
    images: imageUrls,
    locationHint,
    contact,
    expiresAt,
    requestedBy: req.user._id
  });

  await request.populate("requestedBy", "fullName userName avatar");
  emitRequestChanged("created", request.toObject());

  res.status(201).json(
    new ApiResponse(201, { request }, "Request created successfully")
  );
});

const getAllRequests = asyncHandler(async (req, res) => {
  const {
    category,
    status,
    page = 1,
    limit = DEFAULT_PAGE_SIZE
  } = req.query;

  const query = {};

  if (category) query.category = category;

  query.status = status
    ? status
    : { $in: ["open", "in-progress"] };

  const skip = (page - 1) * limit;

  const [requests, total] = await Promise.all([
    Request.find(query)
      .populate("requestedBy", "fullName userName avatar branch year")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    Request.countDocuments(query)
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        requests,
        pagination: {
          total,
          page: Number(page),
          pages: Math.ceil(total / limit)
        }
      },
      "Requests retrieved successfully"
    )
  );
});

const getRequestById = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id)
    .populate("requestedBy", "fullName userName avatar branch year hostel")
    .populate("acceptedHelper", "fullName userName avatar");

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  // Attach phone numbers conditionally:
  // - request owner: can see acceptedHelper phone
  // - acceptedHelper: can see request owner's phone
  // - super_admin: can see both
  try {
    const viewerId = req.user?._id?.toString?.() || null;
    const ownerId = request.requestedBy?._id?.toString?.() || request.requestedBy?.toString?.();
    const acceptedHelperId = request.acceptedHelper?._id?.toString?.() || request.acceptedHelper?.toString?.() || null;

    if (viewerId) {
      // owner viewing -> include acceptedHelper phone
      if (viewerId === ownerId && acceptedHelperId && request.contact === 'call') {
        const helper = await User.findById(acceptedHelperId).select('phone');
        if (helper && helper.phone) {
          // ensure acceptedHelper is an object
          if (request.acceptedHelper && typeof request.acceptedHelper === 'object') {
            request.acceptedHelper = request.acceptedHelper.toObject ? request.acceptedHelper.toObject() : request.acceptedHelper;
            request.acceptedHelper.phone = helper.phone;
          } else {
            request.acceptedHelper = { _id: acceptedHelperId, phone: helper.phone };
          }
        }
      }

      // accepted helper viewing -> include owner phone
      if (acceptedHelperId && viewerId === acceptedHelperId && request.contact === 'call') {
        const owner = await User.findById(ownerId).select('phone');
        if (owner && owner.phone) {
          request.requestedBy = request.requestedBy.toObject ? request.requestedBy.toObject() : request.requestedBy;
          request.requestedBy.phone = owner.phone;
        }
      }

      // super_admin can see both
      if (req.user?.role === 'super_admin') {
        if (acceptedHelperId) {
          const helper = await User.findById(acceptedHelperId).select('phone');
          if (helper && helper.phone) {
            request.acceptedHelper = request.acceptedHelper.toObject ? request.acceptedHelper.toObject() : request.acceptedHelper;
            request.acceptedHelper.phone = helper.phone;
          }
        }
        const owner = await User.findById(ownerId).select('phone');
        if (owner && owner.phone) {
          request.requestedBy = request.requestedBy.toObject ? request.requestedBy.toObject() : request.requestedBy;
          request.requestedBy.phone = owner.phone;
        }
      }
    }
  } catch (err) {
    console.error('attach phones error', err.message);
  }

  res.status(200).json(
    new ApiResponse(200, { request }, "Request retrieved successfully")
  );
});

const acceptRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const request = await Request.findById(id);

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  if (request.requestedBy.toString() === req.user._id.toString()) {
    throw new ApiError(400, "You cannot accept your own request");
  }

  if (request.status !== "open") {
    throw new ApiError(400, "Request is not open for acceptance");
  }

  request.status = "in-progress";
  request.acceptedHelper = req.user._id;

  await request.save();

  let chat = await Chat.findOne({ request: request._id });

  if (!chat) {
    chat = await Chat.create({
      request: request._id,
      participants: [
        request.requestedBy,
        req.user._id
      ]
    });
  }

  emitRequestChanged("accepted", request.toObject());
  emitChatListRefresh([request.requestedBy, req.user._id]);


  res.status(200).json(
    new ApiResponse(200, { request, chat }, "Request accepted successfully")
  );
});


const getMyRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({
    requestedBy: req.user._id
  })
    .populate("acceptedHelper", "fullName userName avatar")
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, { requests }, "Your requests retrieved successfully")
  );
});

const updateRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  if (request.requestedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized to update this request");
  }

  if (["fulfilled", "cancelled"].includes(request.status)) {
    throw new ApiError(
      400,
      "Cannot update fulfilled or cancelled requests"
    );
  }

  // 5-minute edit window
  const createdAt = new Date(request.createdAt);
  const now = new Date();
  const diffMinutes = (now - createdAt) / (1000 * 60);
  if (diffMinutes > EDIT_WINDOW_MINUTES) {
    throw new ApiError(400, `Requests can only be edited within ${EDIT_WINDOW_MINUTES} minutes of posting.`);
  }

  const {
    title,
    description,
    category,
    locationHint
  } = req.body;

  // AI Moderation Filter
  const moderationResult = await validateHelpRequest({ title, description, category });
  if (moderationResult.isSpamOrIrrelevant) {
    throw new ApiError(400, `AI Moderation Warning: ${moderationResult.reasoning || "spam or irrelevant"}. Please revise the title and description to be serious and community-focused.`);
  }

  const updatedRequest = await Request.findByIdAndUpdate(
    req.params.id,
    { title, description, category, locationHint },
    { new: true, runValidators: true }
  ).populate("requestedBy", "fullName userName avatar");
  emitRequestChanged("updated", updatedRequest.toObject());

  res.status(200).json(
    new ApiResponse(
      200,
      { request: updatedRequest },
      "Request updated successfully"
    )
  );
});

const cancelRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  if (request.requestedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized to cancel this request");
  }

  if (request.status === "fulfilled") {
    throw new ApiError(400, "Cannot cancel fulfilled request");
  }

  const createdAt = new Date(request.createdAt);
  const now = new Date();
  const diffMinutes = (now - createdAt) / (1000 * 60);
  if (diffMinutes > REQUEST_DELETE_TIME) {
    throw new ApiError(400, `Requests can only be cancelled within ${REQUEST_DELETE_TIME} minutes of posting.`);
  }

  request.status = "cancelled";
  await request.save();
  emitRequestChanged("cancelled", request.toObject());

  res.status(200).json(
    new ApiResponse(200, { request }, "Request cancelled successfully")
  );
});

const fulfillRequest = asyncHandler(async (req, res) => {
  const { helperId } = req.body;
  const request = await Request.findById(req.params.id);

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  if (request.requestedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized to fulfill this request");
  }

  if (!["open", "in-progress"].includes(request.status)) {
    throw new ApiError(
      400,
      "Only active requests can be fulfilled"
    );
  }

  const responses = await Response.find({ request: request._id }).select("responder status");
  const responderIds = responses.map((response) => response.responder.toString());
  const currentHelperId = request.acceptedHelper?.toString() || null;

  let selectedHelperId = helperId?.toString().trim() || currentHelperId;

  if (!selectedHelperId) {
    throw new ApiError(400, "Please select the user who helped you");
  }

  const isValidSelectedHelper =
    responderIds.includes(selectedHelperId) || currentHelperId === selectedHelperId;

  if (!isValidSelectedHelper) {
    throw new ApiError(400, "Selected helper did not respond to this request");
  }

  if (request.acceptedHelper?.toString() !== selectedHelperId) {
    request.acceptedHelper = selectedHelperId;
  }

  await Response.updateMany(
    { request: request._id },
    {
      $set: {
        status: "rejected",
      },
    }
  );

  await Response.updateMany(
    { request: request._id, responder: selectedHelperId },
    {
      $set: {
        status: "completed",
      },
    }
  );

  request.status = "fulfilled";
  request.fulfilledAt = new Date();
  await request.save();

  if (request.acceptedHelper) {
    await User.findByIdAndUpdate(
      request.acceptedHelper,
      { $inc: { helpCount: 1 } }
    );
  }

  emitRequestChanged("fulfilled", request.toObject());

  res.status(200).json(
    new ApiResponse(200, { request }, "Request marked as fulfilled")
  );
});

const deleteRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  if (request.requestedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Not authorized to update this request");
  }

  if (request.status !== "open") {
    throw new ApiError(400, "Only open request can be deleted");
  }

  const createdAt = new Date(request.createdAt);
  const now = new Date();
  const diffMinutes = (now - createdAt) / (1000 * 60);
  if (diffMinutes > DELETE_WINDOW_MINUTES) {
    throw new ApiError(400, "request can only be deleted within 5 min of creation");
  }

  const chatExists = await Chat.exists({ request: request._id });

  if (chatExists) {
    throw new ApiError(400, "you can't delete chat has been created");
  }

  await Request.deleteOne({ _id: request._id });
  emitRequestChanged("deleted", { _id: request._id });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Request deleted successfully"));
});

const getRequestStats = asyncHandler(async (req, res) => {
  const activeRequests = await Request.countDocuments({
    status: { $in: ["open", "in-progress"] }
  });

  res.status(200).json({
    success: true,
    data: {
      activeRequests,
    },
  });
});

const adminDeleteRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id).populate("requestedBy", "fullName userName");

  if (!request) {
    throw new ApiError(404, "Request not found");
  }

  const moderationReason = req.body?.reason?.trim() || "Removed by super admin";
  const chats = await Chat.find({ request: request._id });

  if (chats.length > 0) {
    const chatIds = chats.map((chat) => chat._id);
    const affectedParticipants = chats.flatMap((chat) => chat.participants || []);
    await Message.deleteMany({ chat: { $in: chatIds } });
    await Chat.deleteMany({ _id: { $in: chatIds } });
    emitChatListRefresh(affectedParticipants);
  }

  await Request.deleteOne({ _id: request._id });
  emitRequestChanged("deleted", { _id: request._id });

  await createAndEmitNotification({
    user: request.requestedBy._id,
    type: "system",
    title: "Request removed by moderation",
    message: `Your request "${request.title}" was removed. Reason: ${moderationReason}`,
    data: {
      requestId: request._id,
      reason: moderationReason,
    },
    isRead: false,
  });

  return res.status(200).json(
    new ApiResponse(200, { deletedRequestId: request._id }, "Request deleted by super admin")
  );
});

export {
  createRequest,
  getAllRequests,
  getRequestById,
  acceptRequest,
  getMyRequests,
  updateRequest,
  cancelRequest,
  fulfillRequest,
  deleteRequest,
  getRequestStats,
  adminDeleteRequest
};
