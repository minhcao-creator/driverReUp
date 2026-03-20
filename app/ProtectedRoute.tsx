import React, { useContext, useEffect } from "react";
import { AuthContext } from "./AuthContext";

interface Props {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  // const navigation = useNavigation<StackNavigationProp<RootStackParamList, "home">>();
  // const [loading, setLoading] = useState(true)

  const { user } = useContext(AuthContext);

  const checkRole = async () => {
    if (user.role.name !== 'driver') return
    // setLoading(false)
  }

  useEffect(() => {
    checkRole()
  }, []);

  return <>{children}</>;
}
