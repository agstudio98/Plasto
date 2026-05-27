const courseService = require('../../services/courseService');
const dbHandler = require('../setup');
const Course = require('../../models/Course');
const User = require('../../models/User');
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

describe('Course Service', () => {
  let user;

  beforeEach(async () => {
    user = await User.create({
      name: 'Instructor User',
      email: 'instructor@example.com',
      password: 'password123',
      username: 'instructor'
    });
  });

  it('should create a new course successfully', async () => {
    const courseData = {
      title: 'New Course',
      description: 'Course Description',
      category: 'Programming',
      coverImage: 'image.jpg',
      modules: [{ title: 'Module 1', content: 'Content 1' }]
    };

    const result = await courseService.createCourse(courseData, user._id);

    expect(result).toHaveProperty('_id');
    expect(result.title).toBe(courseData.title);
    expect(result.creator.toString()).toBe(user._id.toString());
  });

  it('should get all courses', async () => {
    await Course.create({
      title: 'Course 1',
      description: 'Desc 1',
      category: 'Cat 1',
      coverImage: 'img1.jpg',
      creator: user._id
    });

    const courses = await courseService.getAllCourses();
    expect(courses.length).toBe(1);
    expect(courses[0].title).toBe('Course 1');
  });

  it('should delete a course if requester is the creator', async () => {
    const course = await Course.create({
      title: 'Delete Me',
      description: 'Desc',
      category: 'Cat',
      coverImage: 'img.jpg',
      creator: user._id
    });

    const result = await courseService.deleteCourse(course._id, user._id);
    expect(result).toHaveProperty('message', 'Curso eliminado exitosamente');
    
    const courseInDb = await Course.findById(course._id);
    expect(courseInDb).toBeNull();
  });

  it('should not delete a course if requester is not the creator', async () => {
    const course = await Course.create({
      title: 'Keep Me',
      description: 'Desc',
      category: 'Cat',
      coverImage: 'img.jpg',
      creator: user._id
    });

    const otherUserId = new mongoose.Types.ObjectId();

    await expect(courseService.deleteCourse(course._id, otherUserId))
      .rejects.toThrow('Usuario no autorizado para eliminar este curso');
  });
});
