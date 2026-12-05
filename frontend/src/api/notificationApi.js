import client from './client'

// FR-050
export const getNotifications = () => client.get('/notifications').then((res) => res.data)

export const getUnreadCount = () =>
  client.get('/notifications/unread-count').then((res) => res.data.count)

export const markNotificationRead = (id) =>
  client.patch(`/notifications/${id}/read`).then((res) => res.data)

export const markAllNotificationsRead = () => client.patch('/notifications/read-all')
