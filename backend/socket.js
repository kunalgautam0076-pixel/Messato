module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("🟢 Socket connected:", socket.id);

    socket.on("joinOrderRoom", (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on("vendorLocation", (data) => {
      io.to(`order_${data.orderId}`).emit(
        `track_${data.orderId}`,
        data
      );
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected:", socket.id);
    });
  });
};
