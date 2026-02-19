import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/constants/supabase';
import { Group } from '@/types/group';

/**
 * Hook for managing groups with Supabase persistence and real-time sync.
 */
export function useGroups() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGroups = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Get groups where user is a member
            const { data: memberData, error: memberError } = await supabase
                .from('group_members')
                .select('group_id')
                .eq('user_id', user.id);

            if (memberError) throw memberError;
            if (!memberData || memberData.length === 0) {
                setGroups([]);
                return;
            }

            const groupIds = memberData.map((m) => m.group_id);

            const { data: groupsData, error: groupsError } = await supabase
                .from('groups')
                .select('*')
                .in('id', groupIds)
                .order('created_at', { ascending: false });

            if (groupsError) throw groupsError;

            // Get member counts
            const groupsWithCounts: Group[] = await Promise.all(
                (groupsData ?? []).map(async (g) => {
                    const { count } = await supabase
                        .from('group_members')
                        .select('*', { count: 'exact', head: true })
                        .eq('group_id', g.id);

                    return {
                        id: g.id,
                        name: g.name,
                        inviteCode: g.invite_code,
                        createdBy: g.created_by,
                        memberCount: count ?? 1,
                        createdAt: new Date(g.created_at).getTime(),
                    };
                })
            );

            setGroups(groupsWithCounts);
        } catch (error) {
            console.error('Error fetching groups:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Create a new group
    const createGroup = useCallback(async (name: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Insert group
            const { data, error } = await supabase
                .from('groups')
                .insert({ name, created_by: user.id })
                .select()
                .single();

            if (error) throw error;

            // Add creator as owner
            const { error: memberError } = await supabase
                .from('group_members')
                .insert({ group_id: data.id, user_id: user.id, role: 'owner' });

            if (memberError) throw memberError;

            await fetchGroups();
            return data.invite_code as string;
        } catch (error) {
            console.error('Error creating group:', error);
            Alert.alert('Error', 'No se pudo crear el grupo.');
            return null;
        }
    }, [fetchGroups]);

    // Join a group by invite code
    const joinGroup = useCallback(async (code: string) => {
        try {
            const { data, error } = await supabase.rpc('join_group_by_code', {
                code: code.trim().toLowerCase(),
            });

            if (error) throw error;

            await fetchGroups();
            return true;
        } catch (error: any) {
            console.error('Error joining group:', error);
            const msg = error.message?.includes('no válido')
                ? 'El código de invitación no es válido.'
                : 'No se pudo unir al grupo.';
            Alert.alert('Error', msg);
            return false;
        }
    }, [fetchGroups]);

    // Leave a group
    const leaveGroup = useCallback(async (groupId: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from('group_members')
                .delete()
                .eq('group_id', groupId)
                .eq('user_id', user.id);

            if (error) throw error;
            await fetchGroups();
        } catch (error) {
            console.error('Error leaving group:', error);
            Alert.alert('Error', 'No se pudo salir del grupo.');
        }
    }, [fetchGroups]);

    // Real-time subscription
    useEffect(() => {
        fetchGroups();

        const channel = supabase
            .channel('groups-changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'group_members' },
                () => fetchGroups()
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'groups' },
                () => fetchGroups()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [fetchGroups]);

    return {
        groups,
        loading,
        createGroup,
        joinGroup,
        leaveGroup,
        refresh: fetchGroups,
    };
}
