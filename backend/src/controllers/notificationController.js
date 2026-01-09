const Notification = require('../model/NotificationModel');

const notificationController = {

    // Get notifications for a specific user
    async getNotifications(req, res) {
        try {
            const { id } = req.params;

            const notifications = await Notification.findAll({
                where: { user_id: id },
                order: [['createdAt', 'DESC']]
            });

            const unreadCount = notifications.filter(n => !n.is_read).length;

            res.status(200).json({
                success: true,
                message: 'Notifications fetched successfully',
                data: {
                    notifications,
                    unreadCount
                }
            });
        } catch (error) {
            console.error('Error fetching notifications:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    },

    // Mark all notifications as read for a specific user
    async markAllAsRead(req, res) {
        try {
            const { id } = req.params;

            await Notification.update(
                { is_read: true },
                { where: { user_id: id, is_read: false } }
            );

            res.status(200).json({
                success: true,
                message: 'All notifications marked as read'
            });
        } catch (error) {
            console.error('Error marking notifications as read:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
};

module.exports = notificationController;