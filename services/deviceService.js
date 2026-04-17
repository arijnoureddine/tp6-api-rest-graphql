const dbPromise = require('../db');

async function getAllDevices() {
  const { devices } = await dbPromise;
  const docs = await devices.find().exec();
  return docs.map(d => d.toJSON());
}

async function getDeviceById(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function getDevicesByUser(userId) {
  const { devices } = await dbPromise;
  const docs = await devices.find({ selector: { userId } }).exec();
  return docs.map(d => d.toJSON());
}

async function createDevice({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistDevices, createId } = await dbPromise;
  // Vérifier que l'utilisateur existe
  const user = await users.findOne(userId).exec();
  if (!user) throw new Error('Utilisateur non trouvé');
  const inserted = await devices.insert({
    id: createId(), userId, name, type, serialNumber, status
  });
  await persistDevices();
  return inserted.toJSON();
}

async function updateDevice({ id, name, type, serialNumber, status }) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return null;
  const updated = await doc.incrementalPatch({ name, type, serialNumber, status });
  await persistDevices();
  return updated.toJSON();
}

async function deleteDevice(id) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;
  await doc.remove();
  await persistDevices();
  return true;
}

module.exports = { getAllDevices, getDeviceById, getDevicesByUser, createDevice, updateDevice, deleteDevice };