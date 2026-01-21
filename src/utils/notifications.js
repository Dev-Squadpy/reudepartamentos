// Utility for browser notifications

/**
 * Request notification permission from user
 */
export const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
        console.log("Este navegador no soporta notificaciones");
        return false;
    }

    if (Notification.permission === "granted") {
        return true;
    }

    if (Notification.permission !== "denied") {
        const permission = await Notification.requestPermission();
        return permission === "granted";
    }

    return false;
};

/**
 * Show a notification
 * @param {string} title - Notification title
 * @param {object} options - Notification options
 */
export const showNotification = (title, options = {}) => {
    if (Notification.permission !== "granted") {
        return;
    }

    const defaultOptions = {
        icon: '/vite.svg',
        badge: '/vite.svg',
        vibrate: [200, 100, 200],
        requireInteraction: false,
        ...options
    };

    try {
        const notification = new Notification(title, defaultOptions);

        // Auto close after 5 seconds
        setTimeout(() => notification.close(), 5000);

        // Optional: Handle click
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
    } catch (error) {
        console.error("Error showing notification:", error);
    }
};

/**
 * Notify about new meeting
 */
export const notifyNewMeeting = (date, type) => {
    showNotification('📅 Nueva Reunión Creada', {
        body: `Reunión de ${type} programada para ${date}`,
        tag: 'new-meeting'
    });
};

/**
 * Notify about assignment
 */
export const notifyAssignment = (position, userName) => {
    showNotification('👤 Nueva Asignación', {
        body: `${userName} ha sido asignado como ${position}`,
        tag: 'assignment'
    });
};

/**
 * Notify about new chat message
 */
export const notifyChatMessage = (sender, message) => {
    showNotification(`💬 Mensaje de ${sender}`, {
        body: message.substring(0, 100),
        tag: 'chat-message'
    });
};

/**
 * Notify about meeting start
 */
export const notifyMeetingStart = (type) => {
    showNotification('▶️ Reunión Iniciada', {
        body: `La reunión de ${type} ha comenzado`,
        tag: 'meeting-start',
        requireInteraction: true
    });
};

/**
 * Notify about confirmation
 */
export const notifyConfirmation = (userName, confirmed, position) => {
    const title = confirmed ? '✅ Asistencia Confirmada' : '❌ Asistencia Rechazada';
    const body = `${userName} ha ${confirmed ? 'confirmado' : 'rechazado'} su asignación como ${position}`;

    showNotification(title, {
        body,
        tag: 'confirmation',
        requireInteraction: !confirmed // Require interaction if rejected (important!)
    });
};
