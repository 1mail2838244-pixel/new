import { User } from '../types';
import { mockUsers } from '../data/mockData';

class AuthService {
  private currentUser: User | null = null;

  login(email: string, password: string): Promise<User | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock authentication - in real app, this would hit an API
        if (password === 'admin' || password === 'cashier') {
          const user = mockUsers.find(u => 
            u.email === email && u.role === password
          );
          if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            resolve(user);
          } else {
            resolve(null);
          }
        } else {
          resolve(null);
        }
      }, 500);
    });
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
  }

  getCurrentUser(): User | null {
    if (this.currentUser) {
      return this.currentUser;
    }
    
    const stored = localStorage.getItem('currentUser');
    if (stored) {
      this.currentUser = JSON.parse(stored);
      return this.currentUser;
    }
    
    return null;
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }
}

export const authService = new AuthService();