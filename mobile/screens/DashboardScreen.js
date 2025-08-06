// screens/DashboardScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  RefreshControl,
  StatusBar
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { globalStyles, colors } from '../App';

const { width: screenWidth } = Dimensions.get('window');

export default function DashboardScreen({ userStats, updateUserStats, navigation }) {
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    // Animate screen entry
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    
    // Simulate data refresh
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Update stats with small random increments
    const updatedStats = {
      ...userStats,
      carbonSaved: userStats.carbonSaved + Math.random() * 0.5,
      ecoScore: Math.min(10, userStats.ecoScore + (Math.random() - 0.5) * 0.2),
      moneySaved: userStats.moneySaved + Math.floor(Math.random() * 50)
    };
    
    updateUserStats(updatedStats);
    setRefreshing(false);
  };

  const StatCard = ({ icon, title, value, subtitle, color = colors.primary, onPress }) => (
    <TouchableOpacity 
      style={[globalStyles.card, { flex: 1, margin: 8 }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={globalStyles.center}>
        <Text style={{ fontSize: 24, marginBottom: 8 }}>{icon}</Text>
        <Text style={[globalStyles.statValue, { color, fontSize: 24 }]}>{value}</Text>
        <Text style={[globalStyles.statLabel, { fontSize: 12 }]}>{title}</Text>
        {subtitle && (
          <Text style={[globalStyles.statLabel, { fontSize: 10, marginTop: 2 }]}>{subtitle}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const ActionCard = ({ icon, title, description, color, onPress }) => (
    <TouchableOpacity 
      style={globalStyles.card}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={globalStyles.row}>
        <View style={globalStyles.flex1}>
          <View style={globalStyles.row}>
            <Text style={{ fontSize: 20, marginRight: 12 }}>{icon}</Text>
            <View style={globalStyles.flex1}>
              <Text style={[globalStyles.title, { fontSize: 16, marginBottom: 4 }]}>{title}</Text>
              <Text style={[globalStyles.subtitle, { fontSize: 14, marginBottom: 0 }]}>{description}</Text>
            </View>
          </View>
        </View>
        <View style={{ 
          backgroundColor: color, 
          width: 32, 
          height: 32, 
          borderRadius: 16, 
          alignItems: 'center', 
          justifyContent: 'center' 
        }}>
          <Text style={{ color: 'white', fontSize: 18 }}>→</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.gradientStart} />
      
      {/* Header */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={{
          paddingTop: 50,
          paddingBottom: 30,
          paddingHorizontal: 20,
          borderBottomLeftRadius: 30,
          borderBottomRightRadius: 30,
        }}
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={[globalStyles.title, { color: 'white', fontSize: 28 }]}>
            Welcome back! 👋
          </Text>
          <Text style={[globalStyles.subtitle, { color: 'rgba(255,255,255,0.8)', fontSize: 16 }]}>
            You're making a difference for our planet
          </Text>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={globalStyles.flex1}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Impact Summary */}
        <View style={{ marginTop: 20 }}>
          <Text style={[globalStyles.title, { marginHorizontal: 20, marginBottom: 16 }]}>
            Your Impact Today
          </Text>
          
          <View style={{ flexDirection: 'row', paddingHorizontal: 12 }}>
            <StatCard
              icon="🌱"
              title="CO₂ Saved"
              value={`${userStats.carbonSaved?.toFixed(1)}kg`}
              subtitle="This week"
              color={colors.success}
              onPress={() => {/* Navigate to detailed impact */}}
            />
            <StatCard
              icon="⭐"
              title="Eco Score"
              value={`${userStats.ecoScore?.toFixed(1)}`}
              subtitle="/10"
              color={colors.accent}
              onPress={() => {/* Navigate to score breakdown */}}
            />
          </View>
          
          <View style={{ flexDirection: 'row', paddingHorizontal: 12 }}>
            <StatCard
              icon="💰"
              title="Money Saved"
              value={`₹${userStats.moneySaved}`}
              subtitle="This month"
              color={colors.info}
              onPress={() => {/* Navigate to savings details */}}
            />
            <StatCard
              icon="📱"
              title="Products Scanned"
              value={userStats.productsScanned}
              subtitle="Total"
              color={colors.secondary}
              onPress={() => {/* Navigate to scan history */}}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={{ marginTop: 30 }}>
          <Text style={[globalStyles.title, { marginHorizontal: 20, marginBottom: 16 }]}>
            Quick Actions
          </Text>
          
          <ActionCard
            icon="📸"
            title="Scan Product"
            description="Analyze sustainability of any product"
            color={colors.primary}
            onPress={() => navigation.navigate('Scanner')}
          />
          
          <ActionCard
            icon="🔍"
            title="Find Alternatives"
            description="Discover eco-friendly options"
            color={colors.secondary}
            onPress={() => navigation.navigate('Alternatives')}
          />
          
          <ActionCard
            icon="📊"
            title="Track Progress"
            description="View detailed impact analytics"
            color={colors.info}
            onPress={() => {/* Navigate to analytics */}}
          />
        </View>

        {/* Recent Activity */}
        <View style={{ marginTop: 30, marginBottom: 100 }}>
          <Text style={[globalStyles.title, { marginHorizontal: 20, marginBottom: 16 }]}>
            Recent Activity
          </Text>
          
          <RecentActivityCard
            icon="🌿"
            title="Found 3 eco alternatives"
            subtitle="for Samsung Galaxy Buds"
            time="2 hours ago"
            impact="+1.2kg CO₂ saved"
          />
          
          <RecentActivityCard
            icon="📱"
            title="Scanned organic cotton t-shirt"
            subtitle="Eco score: 9.2/10"
            time="5 hours ago"
            impact="+0.8kg CO₂ saved"
          />
          
          <RecentActivityCard
            icon="💰"
            title="Saved ₹200 on sustainable shoes"
            subtitle="Chose local brand over imported"
            time="1 day ago"
            impact="+2.1kg CO₂ saved"
          />
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          bottom: 100,
          right: 20,
          width: 60,
          height: 60,
          borderRadius: 30,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
        onPress={() => navigation.navigate('Scanner')}
        activeOpacity={0.8}
      >
        <Text style={{ fontSize: 24, color: 'white' }}>📸</Text>
      </TouchableOpacity>
    </View>
  );
}

const RecentActivityCard = ({ icon, title, subtitle, time, impact }) => (
  <View style={[globalStyles.card, { marginHorizontal: 20, marginVertical: 6 }]}>
    <View style={globalStyles.row}>
      <Text style={{ fontSize: 20, marginRight: 12 }}>{icon}</Text>
      <View style={globalStyles.flex1}>
        <Text style={[globalStyles.title, { fontSize: 14, marginBottom: 2 }]}>{title}</Text>
        <Text style={[globalStyles.subtitle, { fontSize: 12, marginBottom: 4 }]}>{subtitle}</Text>
        <View style={globalStyles.row}>
          <Text style={[globalStyles.statLabel, { fontSize: 11 }]}>{time}</Text>
          <Text style={[globalStyles.statLabel, { fontSize: 11, color: colors.success, fontWeight: '600' }]}>
            {impact}
          </Text>
        </View>
      </View>
    </View>
  </View>
);