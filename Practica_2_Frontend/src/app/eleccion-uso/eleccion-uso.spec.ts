import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EleccionUso } from './eleccion-uso';

describe('EleccionUso', () => {
  let component: EleccionUso;
  let fixture: ComponentFixture<EleccionUso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EleccionUso],
    }).compileComponents();

    fixture = TestBed.createComponent(EleccionUso);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
