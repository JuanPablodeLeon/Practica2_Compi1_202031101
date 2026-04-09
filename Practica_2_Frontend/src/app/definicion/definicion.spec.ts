import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Definicion } from './definicion';

describe('Definicion', () => {
  let component: Definicion;
  let fixture: ComponentFixture<Definicion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Definicion],
    }).compileComponents();

    fixture = TestBed.createComponent(Definicion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
