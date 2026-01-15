import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

function TabBarItem({
  isFocused,
  icon,
  label,
  onPress,
}: {
  isFocused: boolean;
  icon: React.ReactNode;
  label: string | ((props: any) => React.ReactNode);
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      onPress={onPress}
      style={styles.tab}
      activeOpacity={0.7}
    >
      <View style={[styles.iconLabelContainer, { opacity: isFocused ? 1 : 0.6 }]}> 
        {icon}
        <Text
          style={{
            color: isFocused ? '#fff' : '#687076',
            fontSize: 10,
            marginTop: 2,
            fontWeight: isFocused ? 'bold' : 'normal',
            maxWidth: 70,
            textAlign: 'center',
            lineHeight: 12,
          }}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {typeof label === 'function'
            ? label({
                focused: isFocused,
                color: isFocused ? '#fff' : '#687076',
                position: 'below-icon',
                children: '',
              })
            : label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

export default function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;
        const isFocused = state.index === index;
        const icon = options.tabBarIcon
          ? options.tabBarIcon({ focused: isFocused, color: isFocused ? '#0a7ea4' : '#687076', size: 28 })
          : null;
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };
        return (
          <TabBarItem
            key={route.key}
            isFocused={isFocused}
            icon={icon}
            label={label}
            onPress={onPress}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1A1F1A',
    paddingVertical: 20,
    paddingHorizontal: 0,
    borderTopWidth: 0.5,
    borderTopColor: '#333',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    minWidth: 40,
    flexBasis: 0,
    flexGrow: 1,
  },
  iconLabelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: 50,
  },
}); 