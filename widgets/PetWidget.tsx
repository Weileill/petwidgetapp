import { Text, VStack } from "@expo/ui/swift-ui";
import { font } from "@expo/ui/swift-ui/modifiers";
import { createWidget } from "expo-widgets";

export type PetWidgetProps = {
  name?: string;
  level?: number;
  state?: string;
  dialogue?: string;
};

const PetWidgetView = (props: PetWidgetProps) => {
  "widget";

  return (
    <VStack spacing={6} alignment="leading">
      <Text modifiers={[font({ size: 18, weight: "bold" })]}>
        {props.name ?? "Pocket Gremlin"}
      </Text>
      <Text>Level {props.level ?? 1}</Text>
      <Text>{props.state ?? "普通"}</Text>
      <Text>{props.dialogue ?? "打開 app 看看我。"}</Text>
    </VStack>
  );
};

export default createWidget<PetWidgetProps>("PetWidget", PetWidgetView);
