package org.example.configuration.openapi;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfiguration {

    private static final String BEARER_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI bingoOpenApi(@Value("${bingo.api-docs.server-url}") String serverUrl) {
        SecurityScheme bearerToken = new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT");

        OpenAPI openApi = new OpenAPI()
                .info(new Info().title("BingoChat API").version("1.0.0"))
                .components(new Components().addSecuritySchemes(BEARER_SCHEME, bearerToken))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME));

        if (!serverUrl.isBlank()) {
            openApi.addServersItem(new Server().url(serverUrl));
        }
        return openApi;
    }
}
