const fs = require('fs');
const path = require('path');
const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');
const userRoutes = require('./routes/userRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const userResolver = require('./userResolver');
const deviceResolver = require('./deviceResolver');

const app = express();
const port = 5000;

const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API REST/GraphQL avec RxDB' });
});

app.all('/graphql', createHandler({
  schema,
  rootValue: { ...userResolver, ...deviceResolver }
}));

app.use('/users', userRoutes);
app.use('/devices', deviceRoutes);

app.listen(port, () => {
  console.log(`Serveur démarré sur http://localhost:${port}`);
  console.log('GraphQL disponible sur http://localhost:5000/graphql');
});