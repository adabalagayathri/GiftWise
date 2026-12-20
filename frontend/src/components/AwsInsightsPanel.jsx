
import Container from "@cloudscape-design/components/container";
import Header from "@cloudscape-design/components/header";
import ColumnLayout from "@cloudscape-design/components/column-layout";
import Badge from "@cloudscape-design/components/badge";
import SpaceBetween from "@cloudscape-design/components/space-between";
import Box from "@cloudscape-design/components/box";
import StatusIndicator from "@cloudscape-design/components/status-indicator";

function AwsInsightsPanel() {
  return (
    <section style={{ maxWidth: "1100px", margin: "50px auto", padding: "0 24px" }}>
      <Container
        header={
          <Header
            variant="h2"
            description="An overview of the capabilities available in your GiftWise discovery experience."
            actions={<Badge color="green">AWS Cloudscape</Badge>}
          >
            GiftWise Discovery Insights
          </Header>
        }
      >
        <SpaceBetween size="l">
          <ColumnLayout columns={3} borders="vertical">
            <Box>
              <SpaceBetween size="xs">
                <Box variant="awsui-key-label">Gift discovery</Box>
                <StatusIndicator type="success">
                  Available
                </StatusIndicator>
                <Box color="text-body-secondary">
                  Personalized gift recommendations.
                </Box>
              </SpaceBetween>
            </Box>

            <Box>
              <SpaceBetween size="xs">
                <Box variant="awsui-key-label">AI assistance</Box>
                <StatusIndicator type="success">
                  Available
                </StatusIndicator>
                <Box color="text-body-secondary">
                  AI-powered gift discovery using your preferences.
                </Box>
              </SpaceBetween>
            </Box>

            <Box>
              <SpaceBetween size="xs">
                <Box variant="awsui-key-label">Wishlist</Box>
                <StatusIndicator type="success">
                  Available
                </StatusIndicator>
                <Box color="text-body-secondary">
                  Save and manage your favorite gifts.
                </Box>
              </SpaceBetween>
            </Box>
          </ColumnLayout>

          <Box color="text-body-secondary" fontSize="body-s">
            Built with AWS Cloudscape Design System, an open-source
            React component library from Amazon Web Services.
          </Box>
        </SpaceBetween>
      </Container>
    </section>
  );
}

export default AwsInsightsPanel;
