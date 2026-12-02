import type {
  DonationItem,
  DonationStatus,
  DonorOrganizationType,
  PlatformStats,
  UserAccount,
  UserRole,
  UserStatus,
} from '../types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed. Please try again.');
  }
  return data as T;
}

export const api = {
  login(email: string, password: string) {
    return request<{ user: UserAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    organizationName: string;
    organizationType?: DonorOrganizationType;
    registrationId?: string;
    phone: string;
    address: string;
    city: string;
  }) {
    return request<{ user: UserAccount }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getStats() {
    return request<PlatformStats>('/api/stats');
  },

  getDonations() {
    return request<{ donations: DonationItem[] }>('/api/donations');
  },

  createDonation(payload: Partial<DonationItem>) {
    return request<{ donation: DonationItem }>('/api/donations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  claimDonation(
    id: string,
    payload: {
      ngoId: string;
      ngoName: string;
      volunteerName: string;
      volunteerPhone?: string;
      vehicleInfo?: string;
      estimatedArrival?: string;
    }
  ) {
    return request<{ donation: DonationItem }>(`/api/donations/${id}/claim`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateDonationStatus(id: string, status: DonationStatus, pin?: string) {
    return request<{ donation: DonationItem }>(`/api/donations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, pin }),
    });
  },

  deleteDonation(id: string) {
    return request<{ ok: boolean }>(`/api/donations/${id}`, {
      method: 'DELETE',
    });
  },

  getUsers() {
    return request<{ users: UserAccount[] }>('/api/users');
  },

  updateUserStatus(id: string, status: UserStatus) {
    return request<{ user: UserAccount }>(`/api/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
