import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DialogManagerService } from './services/dialog-manager.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  constructor(private dialogManager: DialogManagerService) {}
}

