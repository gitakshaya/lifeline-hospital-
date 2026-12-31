import React from 'react';
import { View, Text, TouchableOpacity, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeProvider, useTheme, BRAND } from './src/theme';
import HomeScreen from './src/screens/HomeScreen';
import FacilitiesScreen from './src/screens/FacilitiesScreen';
import PlansScreen from './src/screens/PlansScreen';
import PlanDetailScreen from './src/screens/PlanDetailScreen';
// import BillingScreen from './src/screens/BillingScreen'; // Billing & TPA module commented out
import ReviewsScreen from './src/screens/ReviewsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import PaymentScreen from './src/screens/PaymentScreen';
import IdCardScreen from './src/screens/IdCardScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function ResponsiveTabBar(props) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const isDesktop = width >= 900;

  if (!isDesktop) {
    return <BottomTabBar {...props} />;
  }

  return (
    <View
      style={{
        backgroundColor: colors.card,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        alignItems: 'center',
        paddingVertical: 8,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          width: '100%',
          maxWidth: 860,
          justifyContent: 'space-around',
          alignItems: 'center',
          paddingHorizontal: 16,
        }}
      >
        {props.state.routes.map((route, index) => {
          const { options } = props.descriptors[route.key];
          const label = options.tabBarLabel ?? options.title ?? route.name;
          const isFocused = props.state.index === index;

          const onPress = () => {
            const event = props.navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              props.navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 18,
                borderRadius: 10,
                backgroundColor: isFocused ? (colors.dark ? colors.chip : '#FDECEC') : 'transparent',
              }}
            >
              <Text
                style={{
                  color: isFocused ? (colors.dark ? colors.primary : BRAND.red) : colors.muted,
                  fontWeight: isFocused ? '800' : '600',
                  fontSize: 14,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function Tabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      tabBar={(props) => <ResponsiveTabBar {...props} />}
      screenOptions={{
        tabBarActiveTintColor: colors.dark ? colors.primary : BRAND.red,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerStyle: { backgroundColor: BRAND.navy },
        headerTintColor: '#fff',
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Lifeline' }} />
      <Tab.Screen name="Facilities" component={FacilitiesScreen} />
      <Tab.Screen name="Plans" component={PlansScreen} />
      {/* <Tab.Screen name="Billing" component={BillingScreen} options={{ title: 'Billing & TPA' }} /> */}
      <Tab.Screen name="Reviews" component={ReviewsScreen} />
      <Tab.Screen name="Theme" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { colors, isDark } = useTheme();
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.bg, card: colors.card, text: colors.text, border: colors.border },
  };
  const header = { headerStyle: { backgroundColor: BRAND.navy }, headerTintColor: '#fff' };
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={header}>
        <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={({ route }) => ({ title: route.params?.plan?.name || 'Plan Details' })} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Customer Details' }} />
        <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Payment' }} />
        <Stack.Screen name="IdCard" component={IdCardScreen} options={{ title: 'e-ID Card' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}
