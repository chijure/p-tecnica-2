import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { environment } from '../../../environments/environment';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should GET tasks', () => {
    service.getTasks().subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks`);
    expect(req.request.method).toBe('GET');
  });

  it('should POST create task', () => {
    service.createTask({ title: 'New' }).subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.title).toBe('New');
  });

  it('should PATCH complete task', () => {
    service.completeTask(1).subscribe();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/tasks/1/complete`);
    expect(req.request.method).toBe('PATCH');
  });
});
