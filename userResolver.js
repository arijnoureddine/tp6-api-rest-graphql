const userService = require('./services/userService');

module.exports = {
  user: ({ id }) => userService.getUserById(id),
  users: () => userService.getAllUsers(),
  addUser: ({ name, email, password }) => userService.createUser({ name, email, password }),
  updateUser: ({ id, name, email, password }) => userService.updateUser({ id, name, email, password }),
  deleteUser: ({ id }) => userService.deleteUser(id)
};