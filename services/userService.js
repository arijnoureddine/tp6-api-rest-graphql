const dbPromise = require('../db');

async function findByEmail(usersCollection, email) {
  return usersCollection.findOne({ selector: { email } }).exec();
}

async function ensureUniqueEmail(usersCollection, email, excludedId = null) {
  const existing = await findByEmail(usersCollection, email);
  if (existing && existing.primary !== excludedId) {
    throw new Error('Adresse e-mail déjà utilisée');
  }
}

async function getAllUsers() {
  const { users } = await dbPromise;
  const docs = await users.find().exec();
  return docs.map(d => d.toJSON());
}

async function getUserById(id) {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function createUser({ name, email, password }) {
  const { users, persistUsers, createId } = await dbPromise;
  await ensureUniqueEmail(users, email);
  const inserted = await users.insert({ id: createId(), name, email, password });
  await persistUsers();
  return inserted.toJSON();
}

async function updateUser({ id, name, email, password }) {
  const { users, persistUsers } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;
  await ensureUniqueEmail(users, email, id);
  const updated = await doc.incrementalPatch({ name, email, password });
  await persistUsers();
  return updated.toJSON();
}

async function deleteUser(id) {
  const { users, devices, persistUsers, persistDevices } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return false;
  // Suppression automatique des devices
  const userDevices = await devices.find({ selector: { userId: id } }).exec();
  for (const device of userDevices) await device.remove();
  await persistDevices();
  await doc.remove();
  await persistUsers();
  return true;
}

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };