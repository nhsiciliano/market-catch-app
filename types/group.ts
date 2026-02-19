/**
 * Group types for Market Catch collaboration
 */

export interface Group {
    id: string;
    name: string;
    inviteCode: string;
    createdBy: string;
    memberCount: number;
    createdAt: number;
}

export interface GroupMember {
    id: string;
    userId: string;
    email: string;
    role: 'owner' | 'member';
    joinedAt: number;
}
