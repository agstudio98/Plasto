const topicService = require('../../services/topicService');
const dbHandler = require('../setup');
const Topic = require('../../models/Topic');
const User = require('../../models/User');
const Comment = require('../../models/Comment');
const mongoose = require('mongoose');

beforeAll(async () => {
  jest.setTimeout(60000);
  await dbHandler.connect();
});

afterEach(async () => {
  await dbHandler.clearDatabase();
});

afterAll(async () => {
  await dbHandler.closeDatabase();
});

describe('Topic Service', () => {
  let user;

  beforeEach(async () => {
    user = await User.create({
      name: 'Topic Author',
      email: 'author@example.com',
      password: 'password123',
      username: 'author'
    });
  });

  it('should create a new topic successfully', async () => {
    const topicData = {
      title: 'Foro de Prueba',
      content: 'Contenido del foro',
      category: 'Programación',
      tags: ['test', 'jest']
    };

    const result = await topicService.createTopic(topicData, user._id);

    expect(result).toHaveProperty('_id');
    expect(result.title).toBe(topicData.title);
    expect(result.author.toString()).toBe(user._id.toString());
  });

  it('should get topics with pagination and stats', async () => {
    const topic = await Topic.create({
      title: 'Topic 1',
      content: 'Content 1',
      author: user._id,
      category: 'IA'
    });

    // Añadir un comentario con valoración para probar las estadísticas
    await Comment.create({
      topic: topic._id,
      user: user._id,
      content: 'Buen tema',
      rating: 5
    });

    const result = await topicService.getTopics({ category: 'IA' });

    expect(result.topics.length).toBe(1);
    expect(result.topics[0].title).toBe('Topic 1');
    expect(result.topics[0].commentCount).toBe(1);
    expect(result.topics[0].averageRating).toBe(5);
  });

  it('should delete a topic and its comments', async () => {
    const topic = await Topic.create({
      title: 'Delete Topic',
      content: 'Content',
      author: user._id
    });

    await Comment.create({
      topic: topic._id,
      user: user._id,
      content: 'Comentario'
    });

    const result = await topicService.deleteTopic(topic._id, user._id);
    expect(result).toBe(true);

    const topicInDb = await Topic.findById(topic._id);
    expect(topicInDb).toBeNull();

    const commentsInDb = await Comment.find({ topic: topic._id });
    expect(commentsInDb.length).toBe(0);
  });
});
