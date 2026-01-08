import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/user/HomeScreen";
import AddComplaintScreen from "../screens/user/AddComplaintScreen";
import MyComplaintScreen from "../screens/user/MyComplaintScreen";

export type UserStackParamList = {
  Home: undefined;
  AddComplaint: undefined;
  MyComplaint: undefined;
};

const Stack = createNativeStackNavigator<UserStackParamList>();

export default function UserNavigator() {
  return (
    <Stack.Navigator
      id="UserStack"
      initialRouteName="Home"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AddComplaint" component={AddComplaintScreen} />
      <Stack.Screen name="MyComplaint" component={MyComplaintScreen} />
    </Stack.Navigator>
  );
}
